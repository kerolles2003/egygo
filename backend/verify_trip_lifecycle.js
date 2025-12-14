import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Models
import User from './src/models/User.js';
import Guide from './src/models/Guide.js';
import Trip from './src/models/Trip.js';
import CallSession from './src/models/CallSession.js';

// Services
import newTripFlowService from './src/services/newTripFlowService.js';
import { TRIP_STATES } from './src/utils/tripStateMachine.js';

// Config
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config(); // Loads .env from current dir

const MOCK_IP = '127.0.0.1';
const MOCK_UA = 'TestScript/1.0';

async function runVerification() {
    console.log('🚀 Starting Trip Lifecycle Verification...');

    if (!process.env.MONGO_URI) {
        console.error('❌ MONGO_URI missing in .env');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Setup Actors
        console.log('\n👤 Setting up actors...');
        const tourist = await User.findOneAndUpdate(
            { email: 'test_tourist_flow@example.com' },
            { 
                name: 'Test Tourist', 
                role: 'tourist', 
                isActive: true, 
                isEmailVerified: true,
                password: 'hashed_password_placeholder' 
            },
            { upsert: true, new: true }
        );
        
        const guideUser = await User.findOneAndUpdate(
            { email: 'test_guide_flow@example.com' },
            { 
                name: 'Test Guide', 
                role: 'guide', 
                isActive: true, 
                isEmailVerified: true,
                password: 'hashed_password_placeholder' 
            },
            { upsert: true, new: true }
        );

        const guideProfile = await Guide.findOneAndUpdate(
            { user: guideUser._id },
            {
                user: guideUser._id,
                name: 'Test Guide Profile',
                isActive: true,
                isVerified: true,
                pricePerHour: 50,
                location: { type: 'Point', coordinates: [30.0444, 31.2357] }, // Cairo
                languages: ['English', 'Arabic']
            },
            { upsert: true, new: true }
        );
        console.log(`✅ Actors ready: Tourist (${tourist._id}), Guide (${guideProfile._id})`);

        // 2. Create Trip (Step 1)
        console.log('\n1️⃣  Step 1: Create Trip (Selecting Guide)');
        const tripData = {
            startAt: new Date(Date.now() + 86400000), // Tomorrow
            meetingAddress: 'Cairo Tower',
            meetingPoint: { type: 'Point', coordinates: [30.0444, 31.2357] },
            totalDurationMinutes: 120,
            notes: 'Test trip flow',
            provinceId: null
        };

        // Create dummy province if needed
        // Assuming PlaceRepository handled resolving province. 
        // We will create raw mongoose model for Province to get an ID.
        const ProvinceSchema = new mongoose.Schema({ name: String, isActive: Boolean }, { strict: false });
        const Province = mongoose.models.Province || mongoose.model('Province', ProvinceSchema);
        
        // Find or Create Cairo province safely
        const genericProvince = await Province.findOne({ name: 'Cairo' }) 
            || await Province.create({ name: 'Cairo', isActive: true });
        
        tripData.provinceId = genericProvince._id;

        const createResult = await newTripFlowService.createTripWithoutGuide(
            tourist._id, 
            tripData, 
            MOCK_IP, 
            MOCK_UA
        );
        
        const tripId = createResult.trip._id;
        console.log(`✅ Trip created: ${tripId} [${createResult.trip.status}]`);
        if (createResult.trip.status !== TRIP_STATES.SELECTING_GUIDE) throw new Error(`Invalid initial state: ${createResult.trip.status}`);

        // 3. Select Guide (Step 3)
        console.log('\n3️⃣  Step 3: Select Guide');
        const selectResult = await newTripFlowService.selectGuideForTrip(
            tripId,
            tourist._id,
            guideProfile._id,
            MOCK_IP,
            MOCK_UA
        );
        console.log(`✅ Guide selected. Status: ${selectResult.trip.status}`);
        if (selectResult.trip.status !== TRIP_STATES.AWAITING_CALL) throw new Error(`Invalid state after guide selection: ${selectResult.trip.status}`);

        // 4. Initiate Call (Step 4)
        console.log('\n4️⃣  Step 4: Initiate Call');
        const callResult = await newTripFlowService.initiateTripCall(
            tripId,
            tourist._id,
            MOCK_IP,
            MOCK_UA
        );
        console.log(`✅ Call initiated. Call ID: ${callResult.callId}`);
        
        const tripAfterCall = await Trip.findById(tripId);
        console.log(`   Trip Status: ${tripAfterCall.status}`);
        if (tripAfterCall.status !== TRIP_STATES.IN_CALL) throw new Error('Trip should be IN_CALL');

        // 5. End Call (Negotiate)
        console.log('\n5️⃣  Step 5: End Call & Negotiate');
        const endCallData = {
            endReason: 'completed',
            summary: 'Agreed on $100 price',
            negotiatedPrice: 100
        };
        const endCallResult = await newTripFlowService.endTripCall(
            callResult.callId,
            tourist._id, 
            endCallData,
            MOCK_IP,
            MOCK_UA
        );
        console.log(`✅ Call ended. Status: ${endCallResult.trip.status}`);
        console.log(`   Negotiated Price: ${endCallResult.trip.negotiatedPrice}`);
        if (endCallResult.trip.status !== TRIP_STATES.PENDING_CONFIRMATION) throw new Error('Trip should be PENDING_CONFIRMATION');

        // 6. Guide Accept
        console.log('\n6️⃣  Step 6: Guide Accept');
        const acceptResult = await newTripFlowService.guideAcceptTrip(
            tripId,
            guideUser._id, 
            MOCK_IP,
            MOCK_UA
        );
        console.log(`✅ Trip accepted. Status: ${acceptResult.trip.status}`);
        if (acceptResult.trip.status !== TRIP_STATES.AWAITING_PAYMENT) throw new Error('Trip should be AWAITING_PAYMENT');

        // 7. Simulating Payment
        console.log('\n7️⃣  Step 7: Simulate Payment Success');
        const paymentResult = await Trip.updateOne(
            { _id: tripId, status: TRIP_STATES.AWAITING_PAYMENT },
            { 
                 status: TRIP_STATES.CONFIRMED,
                 paymentStatus: 'paid',
                 stripePaymentIntentId: 'pi_mock_123456_test'
            }
        );
        
        if (paymentResult.modifiedCount !== 1) throw new Error('Payment manual update failed (Simulated webhook)');
        
        const finalTrip = await Trip.findById(tripId);
        console.log(`✅ Payment Processed. Final Status: ${finalTrip.status}`);
        if (finalTrip.status !== TRIP_STATES.CONFIRMED) throw new Error('Trip should be CONFIRMED');

        console.log('\n✨✨ VERIFICATION SUCCESSFUL: Full Lifecycle Passed ✨✨');
        
        // Cleanup (Optional)
        // await Trip.deleteOne({ _id: tripId });
        // console.log('🧹 Cleanup done');

    } catch (error) {
        console.error('\n❌ VERIFICATION FAILED:', error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

runVerification();
