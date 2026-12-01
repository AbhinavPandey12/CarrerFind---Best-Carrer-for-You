/*
 * GccApplication1.cpp
 *
 * Created: 12/24/2023 1:41:49 AM
 * Author : burha
 */ 

#include <avr/io.h>
#include <util/delay.h>
#define F_CPU 80000000UL


int main(void)
{
    DDRD = 0xff;
	    while (1) 
    {
		PORTD = ~PORTD;
		_delay_ms(1000);
    }
}

