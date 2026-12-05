using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int count = 0;
        foreach (string t in Console.ReadLine().Split()) {
            if (int.Parse(t) >= 60) count++;
        }
        Console.WriteLine(count);
    }
}
