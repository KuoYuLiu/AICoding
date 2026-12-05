using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), count = 0;
        for (int a = 1; a <= n; a++)
            for (int b = a + 1; b <= n; b++)
                for (int c = b + 1; c <= n; c++)
                    if (a * a + b * b == c * c) {
                        Console.WriteLine(a + " " + b + " " + c);
                        count++;
                    }
        Console.WriteLine(count);
    }
}
