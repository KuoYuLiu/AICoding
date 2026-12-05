using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        int total = p[0] * 50 + p[1] * 10 + p[2] * 5 + p[3];
        if (total < 25) Console.WriteLine("need " + (25 - total));
        else
        {
            int ch = total - 25;
            Console.WriteLine("change " + ch);
            Console.WriteLine($"{ch / 10} {ch % 10 / 5} {ch % 5}");
        }
    }
}
