import io from 'socket.io-client'

export default function ({ $config }, inject) {
  const socket = io($config.socketUrl)
  inject('socket', socket)
}