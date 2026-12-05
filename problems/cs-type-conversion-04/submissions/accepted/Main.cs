using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        double x = double.Parse(Console.ReadLine());
        int n = (int)x;
        Console.WriteLine(n);
        Console.WriteLine((x - n).ToString("F2"));
    }
}
