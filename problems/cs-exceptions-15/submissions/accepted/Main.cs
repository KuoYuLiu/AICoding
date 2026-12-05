using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static SortedDictionary<string, int> conf = new SortedDictionary<string, int>(StringComparer.Ordinal);

    static void parseLine(string line, int no) {
        int k = line.IndexOf('=');
        if (k < 0) throw new FormatException("line " + no + ": missing =");
        try {
            conf[line.Substring(0, k)] = int.Parse(line.Substring(k + 1));
        } catch (FormatException) {
            throw new FormatException("line " + no + ": bad value");
        }
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 1; i <= n; i++) {
            try {
                parseLine(Console.ReadLine().Trim(), i);
            } catch (FormatException e) {
                Console.WriteLine(e.Message);
            }
        }
        long sum = 0;
        foreach (var kv in conf) {
            Console.WriteLine(kv.Key + "=" + kv.Value);
            sum += kv.Value;
        }
        Console.WriteLine(sum);
    }
}
