using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int k = 0; k < q; k++)
        {
            int[] p = Console.ReadLine().Trim().Split('-').Select(int.Parse).ToArray();
            int y = p[0], m = p[1], d = p[2];
            bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
            int[] md = { 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };
            if (y < 1 || m < 1 || m > 12 || d < 1 || d > md[m - 1])
            {
                Console.WriteLine("invalid");
                continue;
            }
            int day = d;
            for (int i = 0; i < m - 1; i++) day += md[i];
            Console.WriteLine(day);
        }
    }
}
