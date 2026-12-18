class ApiResponse {
    static ok(res, message = 'OK', data = null) {
        return res.status(200).json({
            success: true,
            message: message,
            data: data,
        });
    }

    static created(res, message = 'Resource Created', data = null) {
        return res.status(201).json({
            success: true,
            message: message,
            data: data,
        });
    }

    static noContent(res, message = 'No Content Present') {
        return res.status(204).json({
            success: true,
            message: message,
        });
    }
}

export default ApiResponse;
