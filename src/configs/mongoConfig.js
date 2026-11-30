const dev = {
    host: process.env.DEV_DB_HOST,
    port: process.env.DEV_DB_PORT ,  
    name: process.env.DEV_DB_NAME,   
}

const prod = {
    host: process.env.PROD_DB_HOST,
    port: process.env.PROD_DB_PORT ,  
    name: process.env.PROD_DB_NAME,   
}


const env = process.env.NODE_ENV || 'dev'
const config = { dev, prod }

export default config[env] || config.dev
