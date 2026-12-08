import { createClient } from "redis"
import { REDIS_URI } from "../../config/config.service.js";

export const redis_client = createClient({
  url: REDIS_URI
});



export async function connectionRedis(){
    try{
        await redis_client.connect()
        console.log("redis is connected")
    }catch(error){
        console.log("redis failed")
    }
}