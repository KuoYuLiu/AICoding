using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int pos = 0, neg = 0;
        foreach (string t in Console.ReadLine().Split()) {
            int x = int.Parse(t);
            if (x > 0) pos += x;
            else if (x < 0) neg += x;
        }
        Console.WriteLine(pos + " " + neg);
    }
}
