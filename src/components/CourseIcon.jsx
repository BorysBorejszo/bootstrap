import React from 'react'
import bootstrapIcon from '../assets/kursy/bootstrap.svg'
import reactIcon from '../assets/kursy/react.svg'
import pythonIcon from '../assets/kursy/python.svg'
import wpfIcon from '../assets/kursy/wpf.svg'
import djangoIcon from '../assets/kursy/django.svg'
import androidIcon from '../assets/kursy/android.svg'

const ICONS = { bootstrap: bootstrapIcon, react: reactIcon, python: pythonIcon, wpf: wpfIcon, android: androidIcon }

// Nazwa kursu zawsze stoi obok, więc ikona jest tylko ozdobą. Znak Django jest jednobarwny i ciemny, dlatego kolor bierze z motywu.
export default function CourseIcon({ id }) {
  return ICONS[id] ? <img className="course-icon" src={ICONS[id]} alt="" /> : <span className="course-icon course-icon-mask" aria-hidden="true" style={{ maskImage: `url("${djangoIcon}")` }} />
}
