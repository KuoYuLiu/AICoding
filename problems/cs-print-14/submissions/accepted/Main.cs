using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 1; i <= n; i++)
        {
            string line = new string(' ', n - i);
            for (int k = 1; k <= i; k++) line += k;
            for (int k = i - 1; k >= 1; k--) line += k;
            Console.WriteLine(line);
        }
    }
}
