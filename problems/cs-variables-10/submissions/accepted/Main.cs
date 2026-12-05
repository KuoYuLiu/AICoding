using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long total = long.Parse(Console.ReadLine());
        long days = total / 1440, hours = total % 1440 / 60, minutes = total % 60;
        Console.WriteLine($"{days} {hours} {minutes}");
    }
}
