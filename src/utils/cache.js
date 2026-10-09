
export const PREFIX = "cache_"
const store = (key, value) =>  {
          try  {
                    const data = JSON.stringify({
                              value,
                              timestamp: Date.now()
                    })
                    localStorage.setItem(`${PREFIX}${key}`, data)
          } catch (error) {
                    throw error
          }
}

const get = (key) => {
          try  {
                    const value = localStorage.getItem(`${PREFIX}${key}`)
                    const item = JSON.parse(value)
                    if(!item) return null
                    // if(isExpires(item, cacheExpiresHours)) {
                    //           await AsyncStorage.removeItem(`${PREFIX}${key}`)
                    //           return null
                    // }
                    return item.value
          } catch (error) {
                    throw error
          }
}



export default  {
          store,
          get
}