import axios  from "axios";
import { showAlert } from "./alert";
const stripe = Stripe('pk_test_51SvH5uFUBG02gx8ESJNMSiPlSsxK3J03lGSKFE5A460kFSs4TFTuCYPviXp12L1Zbx3KcdGpzcUoXlqEvlZvIa2j00EnlJLCR6');

export const bookTour = async (tourId) => {
    try {
        // 1. get checkout session from the server
        const session = await axios(`http://127.0.0.1:2003/api/v1/bookings/checkout-session/${tourId}`)
    
        // 2. create checkout form + chare credit card
        await stripe.redirectToCheckout({
            sessionId: session.data.session.id
        })

    } catch (err) {
        console.log(err)
        showAlert('error', err)
    }

}