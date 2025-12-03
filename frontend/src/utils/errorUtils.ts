export interface ServerValidationError {
    field?: string;
    message: string;
}

export const parseServerValidationErrors = (error: any): ServerValidationError[] => {
    if (!error) return [{ message: 'An unknown error occurred' }];

    // Handle Axios error object directly
    const errorData = error.response?.data || error;

    // Case 1: Standard validation middleware shape (from backend/src/middlewares/validateMiddleware.js)
    // { success: false, message: "Validation failed", errors: [{ field: "...", message: "..." }] }
    if (errorData.errors && Array.isArray(errorData.errors)) {
        return errorData.errors.map((err: any) => ({
            field: err.field,
            message: cleanErrorMessage(err.message)
        }));
    }

    // Case 2: Mongoose/Other shape where errors is an object
    // { message: "Validation failed", errors: { field: { message: "..." } } }
    if (errorData.errors && typeof errorData.errors === 'object' && !Array.isArray(errorData.errors)) {
        return Object.keys(errorData.errors).map(key => ({
            field: key,
            message: errorData.errors[key].message || 'Invalid value'
        }));
    }

    // Case 3: Simple message
    if (errorData.message) {
        return [{ message: errorData.message }];
    }

    // Fallback for generic string errors or unknown objects
    if (typeof errorData === 'string') {
        return [{ message: errorData }];
    }

    return [{ message: 'An unexpected error occurred' }];
};

const cleanErrorMessage = (msg: string): string => {
    // Remove quotes from field names in Joi messages (e.g., "name" is required -> name is required)
    return msg.replace(/"/g, '');
};
