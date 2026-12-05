using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        const double PI = 3.14159;
        double r = double.Parse(Console.ReadLine());
        Console.WriteLine((2 * PI * r).ToString("F2"));
        Console.WriteLine((PI * r * r).ToString("F2"));
    }
}
