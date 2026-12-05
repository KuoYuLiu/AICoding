using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1];
        string output = (a / b).ToString();
        long r = a % b;
        if (r != 0)
        {
            output += ".";
            var seen = new Dictionary<long, int>();
            while (r != 0 && !seen.ContainsKey(r))
            {
                seen[r] = output.Length;
                r *= 10;
                output += (r / b).ToString();
                r %= b;
            }
            if (r != 0) output = output.Substring(0, seen[r]) + "(" + output.Substring(seen[r]) + ")";
        }
        Console.WriteLine(output);
    }
}
