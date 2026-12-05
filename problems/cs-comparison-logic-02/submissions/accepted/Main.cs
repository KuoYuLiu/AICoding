using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int x = int.Parse(Console.ReadLine());
        Console.WriteLine(x >= 1 && x <= 100 ? "in" : "out");
    }
}
