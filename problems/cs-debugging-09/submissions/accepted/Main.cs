using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        if (n == 0) {
            Console.WriteLine("no data");
        } else {
            long sum = 0;
            foreach (string t in Console.ReadLine().Split()) sum += int.Parse(t);
            Console.WriteLine(((double)sum / n).ToString("F2"));
        }
    }
}
