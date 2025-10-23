'use client'
import React, { useEffect, useState } from 'react'
import UploadImage from './UploadImage'
import { addImage } from '@/utils/addImage'

const Image = ({images,setImages,userCredentials}) => {
  
  const [imageUrl,setImageUrl] = useState('');
  const [loading,setLoading] = useState(false);

  useEffect(()=>{
       const uploadImage = async () => {
        console.log("Image uploaded successfully");
        const res = await addImage(imageUrl,userCredentials);
        // if(res.success){
        //   setImages([...images,res.data]);
        // }
       }
       imageUrl && uploadImage();
  },[imageUrl]);

  return (

    <div className=''>
       <UploadImage setImageUrl={setImageUrl} />
      <div>
         {imageUrl && <img src={imageUrl} alt="Uploaded" />}
      </div>
   
    </div>
  )
}

export default Image