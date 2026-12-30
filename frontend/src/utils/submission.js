export function createSubmissionGuard() {
    let inFlight = false;

    return async operation => {
        if (inFlight) {
            return false;
        }

        inFlight = true;

        try {
            await operation();
            return true;
        } finally {
            inFlight = false;
        }
    };
}
