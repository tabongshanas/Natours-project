// import axios from './../../node_modules/axios'
// import {axios} from '/axios';

// document.querySelector('.form').addEventListener('submit', (e) => {
//     e.preventDefault();

//     const input = document.getElementById('input');
//     // alert(`This is your input: ${input.value}`);

//     const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NWJkN2JkZTAyZjc4MmIzY2JiOTYyNCIsImlhdCI6MTc2OTQxODYwMywiZXhwIjoxNzY5OTE4NjAzfQ.cVDQ2gRnDRiDETCQD_qH_2y7__T1Y7pNteKeRKhzD7k'

//     // fetch('/api/v1/tours', {
//     //     method: 'GET',
        
//     //     headers: {
//     //         Authorization: `Bearer ${token}`
//     //     }
//     // })
//     //     .then(res => res.json())
//     //     .then(data => console.log(data))
//     //     .catch(err => console.log(err))

    
//     axios.get('/api/v1/tours')
//         .then(data => console.log(data))
//         .catch(err => console.log(err))
// })






// import axios from 'axios';
// import axios from 'https://cdnjs.cloudflare.com/ajax/libs/axios/0.18.0/axios.min.js'

const login = async (email, password) => {
    try {
        const result = await axios({
            method: 'POST',
            url: 'http://127.0.0.1:2003/api/v1/users/login',
            data: {
                email,
                password
            }
        })

        if (result.data.status === 'success') {
            alert('Logged in successfully!')
            window.setTimeout(() => {
                location.assign('/')
            }, 1500)
        }

        cookieStore.set('jwt', result.data.token)

        console.log(result)
    } catch (err) {
        console.log(err.message)
    }
    
}


export const logout = async () => {
    try {
        const result = await axios({
            method: 'GET',
            url: 'http://127.0.0.1:2003/api/v1/users/logout',
        });

        // if (result.data.status == 'success') location.reload(true);
        
    } catch (err) {
        // showAlert('error', 'Errorlogging out')
    }
}

document.querySelector('.form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    login(email, password)
})

