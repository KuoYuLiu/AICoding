using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int pos = 0, neg = 0;
        bool done = false;
        while (!done)
        {
            foreach (string t in Console.ReadLine().Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries))
            {
                int x = int.Parse(t);
                if (x == 0) { done = true; break; }
                if (x > 0) pos++;
                else neg++;
            }
        }
        Console.WriteLine(pos + " " + neg);
    }
}
