using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++)
        {
            string line = new string(' ', n - 1 - i);
            long c = 1;
            for (int j = 0; j <= i; j++)
            {
                line += (j > 0 ? " " : "") + (c % 10);
                c = c * (i - j) / (j + 1);
            }
            Console.WriteLine(line);
        }
    }
}
