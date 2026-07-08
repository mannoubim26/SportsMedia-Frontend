type AppConfigType = {
    name: string,
    github: {
        title: string,
        url: string
    },
    author: {
        name: string,
        url: string
    },
}

export const appConfig: AppConfigType = {
    name: import.meta.env.VITE_APP_NAME ?? "SportsSocial",
    github: {
        title: "SportsSocial",
        url: "#",
    },
    author: {
        name: "SportsSocial Team",
        url: "#",
    }
}

export const baseUrl = import.meta.env.VITE_BASE_URL ?? ""
