using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        for (int i = 0; i < 3; i++)
        {
            string[] p = Console.ReadLine().Split();
            Console.WriteLine(p[0].PadRight(10) + p[1].PadLeft(5));
        }
    }
}
