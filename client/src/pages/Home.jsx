import React from 'react'
import Banner from '../components/Home/Banner'
import HeroSection from '../components/Home/HeroSection'
import FeatureSection from '../components/Home/FeatureSection'
import Testimonials from '../components/Home/Testimonials'
import CallToAction from '../components/Home/CallToAction'
import Footer from '../components/Home/Footer'

const Home = () => {
  return (
    <div>
     <Banner/>
     <HeroSection/>
     <FeatureSection/>
     <Testimonials/>
     <CallToAction/>
     <Footer/>
    </div>
  )
}

export default Home
