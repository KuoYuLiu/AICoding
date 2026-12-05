using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long sum = 0;
        int ok = 0, bad = 0;
        foreach (string s in Console.ReadLine().Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries)) {
            try {
                sum += int.Parse(s);
                ok++;
            } catch (FormatException) {
                bad++;
            }
        }
        Console.WriteLine(ok == 0 ? "no data" : ((double)sum / ok).ToString("F2"));
        Console.WriteLine(bad);
    }
}
