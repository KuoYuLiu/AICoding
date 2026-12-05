using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int y = p[0], m = p[1], d = p[2];
        if (m < 3)
        {
            m += 12;
            y--;
        }
        int k = y % 100, j = y / 100;
        int h = (d + 13 * (m + 1) / 5 + k + k / 4 + j / 4 + 5 * j) % 7;
        string[] names = { "Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri" };
        Console.WriteLine(names[h]);
    }
}
