using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int h = n / 2;
        for (int i = -h; i <= h; i++) {
            int k = h - Math.Abs(i);
            for (int j = 0; j < k; j++) Console.Write(" ");
            for (int j = 0; j < n - 2 * k; j++) Console.Write("*");
            Console.WriteLine();
        }
    }
}
