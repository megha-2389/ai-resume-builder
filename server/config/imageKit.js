import { ImageKit } from "@imagekit/nodejs/client.js";

const imagekit = new ImageKit({
    privatekey : process.env.IMAGEKIT_PRIVATE_KEY,
    // This is the default and can be omitted
});

export default imagekit




