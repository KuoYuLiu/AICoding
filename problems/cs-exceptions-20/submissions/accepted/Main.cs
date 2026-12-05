using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static HashSet<string> seen = new HashSet<string>();

    static int validate(string line) {
        string[] f = line.Split(',');
        if (f.Length != 3) throw new FormatException("wrong field count");
        int score;
        try {
            score = int.Parse(f[2]);
        } catch (FormatException) {
            throw new FormatException("bad score");
        }
        if (score < 0 || score > 100) throw new FormatException("score out of range");
        if (!seen.Add(f[0])) throw new FormatException("duplicate id " + f[0]);
        return score;
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), ok = 0;
        long sum = 0;
        for (int i = 1; i <= n; i++) {
            string line = Console.ReadLine().Trim();
            try {
                sum += validate(line);
                ok++;
            } catch (FormatException e) {
                Console.WriteLine("line " + i + ": " + e.Message);
            }
        }
        Console.WriteLine("imported " + ok);
        Console.WriteLine(ok == 0 ? "no data" : ((double)sum / ok).ToString("F1"));
    }
}
