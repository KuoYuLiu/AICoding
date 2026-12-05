using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine());
        Console.WriteLine(n * n);
        Console.WriteLine(n * n * n);
        Console.WriteLine(Math.Sqrt(n).ToString("F3"));
    }
}
