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
    name: import.meta.env.VITE_APP_NAME ?? "SportsMedia",
    github: {
        title: "SportsMedia",
        url: "#",
    },
    author: {
        name: "SportsMedia Team",
        url: "#",
    }
}

export const baseUrl = import.meta.env.VITE_BASE_URL ?? ""
