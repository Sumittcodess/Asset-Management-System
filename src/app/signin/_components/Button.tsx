import React from 'react'

function Button() {
    return (
        <div className="mt-4">
            <button
                type="button"
                className="flex w-full items-center justify-center gap-3 rounded-xl border-3 border-gray-200 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all"
            >
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="h-5 w-5" />
                <span>Login with google</span>
            </button>
        </div>
    )
}

export default Button
