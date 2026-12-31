export function createSubmissionGuard() {
    let inFlight = false;

    return async operation => {
        if (inFlight) {
            return false;
        }

        inFlight = true;

        try {
            return await operation();
        } finally {
            inFlight = false;
        }
    };
}
