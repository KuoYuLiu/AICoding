using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long bal = 0, low = 0;
        int idx = 0, firstNeg = 0;
        string line;
        while ((line = Console.ReadLine()) != null && line.Trim() != "end") {
            string[] p = line.Split();
            long amt = long.Parse(p[1]);
            idx++;
            bal += p[0] == "+" ? amt : -amt;
            if (bal < low) low = bal;
            if (bal < 0 && firstNeg == 0) firstNeg = idx;
        }
        Console.WriteLine(bal + "\n" + low + "\n" + firstNeg);
    }
}
