using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int k = int.Parse(Console.ReadLine());
        for (int i = 1; i <= 9; i++) Console.WriteLine($"{k} x {i} = {k * i}");
    }
}
