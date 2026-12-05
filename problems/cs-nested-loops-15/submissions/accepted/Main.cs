using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), found = 0;
        for (int x = 2; found < n; x++) {
            bool prime = true;
            for (int d = 2; d * d <= x; d++)
                if (x % d == 0) {
                    prime = false;
                    break;
                }
            if (prime) {
                found++;
                if (found % 10 != 1) Console.Write(" ");
                Console.Write(x);
                if (found % 10 == 0 || found == n) Console.WriteLine();
            }
        }
    }
}
