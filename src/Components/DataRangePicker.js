import React from 'react'
import { useEffect,useState,useRef } from 'react'


import {DateRange} from 'react-date-range'
import format from 'date-fns/format'
import 'react-date-range/dist/styles.css'; 
import 'react-date-range/dist/theme/default.css';
import './DataRangePicker.css'
const DataRangePicker = ({range,setRange}) => {
    
   
        const [open,setOpen]=useState(false);
        const refone=useRef(null);
        useEffect(()=>{
            document.addEventListener("click",hidenOnClick,true)
        },[])
        const hidenOnClick = (e) => {
            if (refone.current && !refone.current.contains(e.target)) {
                setOpen(false);
            }
        }

           
      
        
    return (
        <>
     
        <h3>Data Date Range Picker</h3>
        <div className="calendarWrap">
            <input 
         
            value={`${format(range[0].startDate, 'MM/dd/yyyy')} - ${format(range[0].endDate, 'MM/dd/yyyy')}`}
            readOnly
            className='inputBox'
            onClick={() => setOpen(!open)}
            
            />

<div ref={refone}>
    <div className="test">
    {open && (
        <DateRange
            onChange={item => setRange([item.selection])}
            editableDateInputs={false}
            moveRangeOnFirstSelection={false}
            ranges={range}
            months={2}
            direction='horizontal'
            className='calenderElement'
        />
    )}
    </div>
</div>

        </div>
        
        
        </>
    )
}

export default DataRangePicker