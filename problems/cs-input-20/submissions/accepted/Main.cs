using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        var sums = new List<long>();
        long cur = 0;
        bool inBlock = false;
        string line;
        while ((line = Console.ReadLine()) != null)
        {
            if (line.Trim() == "")
            {
                if (inBlock) sums.Add(cur);
                cur = 0;
                inBlock = false;
            }
            else
            {
                cur += long.Parse(line);
                inBlock = true;
            }
        }
        if (inBlock) sums.Add(cur);
        int best = 0;
        for (int i = 0; i < sums.Count; i++)
        {
            Console.WriteLine(sums[i]);
            if (sums[i] > sums[best]) best = i;
        }
        Console.WriteLine(best + 1);
    }
}
