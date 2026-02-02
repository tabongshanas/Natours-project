import axios from 'axios';
import { showAlert } from './alert';

// type is eigth password or data
export const updateSettings = async (data, type) => {
    try {
        const url = type === 'password' ? 'http://127.0.0.1:2003/api/v1/users/updatePassword' : 'http://127.0.0.1:2003/api/v1/users/updateMe'

        const res = await axios({
            method: 'PATCH',
            url,
            data
        })

        if (res.data.status === 'success') {    
            showAlert('success', `${type.toUpperCase()} updated successfully`)
        }

    } catch (err) {
        showAlert('error', err.response.data.message)
    }
} 