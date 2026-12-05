using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] first = Console.ReadLine().Split();
        long bal = long.Parse(first[0]);
        int q = int.Parse(first[1]), count = 0, reward = 0;
        for (int i = 0; i < q; i++)
        {
            string[] p = Console.ReadLine().Split();
            long x = long.Parse(p[1]);
            if (p[0] == "top")
            {
                if (x > 10000) Console.WriteLine("limit");
                else bal += x;
            }
            else if (bal < x) Console.WriteLine("fail");
            else
            {
                bal -= x;
                count++;
                if (count % 5 == 0)
                {
                    bal += 10;
                    reward += 10;
                }
            }
        }
        Console.WriteLine($"{bal} {count} {reward}");
    }
}
