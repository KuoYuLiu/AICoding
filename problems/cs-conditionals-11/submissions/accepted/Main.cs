using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        int y = p[0], m = p[1];
        if (m < 1 || m > 12) Console.WriteLine("invalid");
        else if (m == 2)
        {
            bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
            Console.WriteLine(leap ? 29 : 28);
        }
        else if (m == 4 || m == 6 || m == 9 || m == 11) Console.WriteLine(30);
        else Console.WriteLine(31);
    }
}
