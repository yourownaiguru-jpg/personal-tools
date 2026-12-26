import './style.css'
import { App } from './ui/app'
import { createServices } from './ui/compose'

new App(document.getElementById('app')!, createServices())
