using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), count = 0;
        long sum = 0;
        for (int i = 1; i <= n; i++)
            if (i % 3 == 0 || i % 5 == 0) {
                sum += i;
                count++;
            }
        Console.WriteLine(sum + " " + count);
    }
}
