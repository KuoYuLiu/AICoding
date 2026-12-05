using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        var stock = new SortedDictionary<string, long>(StringComparer.Ordinal);
        string line;
        while ((line = Console.ReadLine()) != null && line.Trim() != "end") {
            string[] p = line.Split();
            stock.TryGetValue(p[1], out long have);
            if (p[0] == "query") {
                Console.WriteLine(have);
                continue;
            }
            long qty = long.Parse(p[2]);
            if (p[0] == "add") stock[p[1]] = have + qty;
            else if (have < qty) Console.WriteLine("not enough " + p[1]);
            else stock[p[1]] = have - qty;
        }
        bool any = false;
        foreach (var kv in stock)
            if (kv.Value > 0) {
                Console.WriteLine(kv.Key + " " + kv.Value);
                any = true;
            }
        if (!any) Console.WriteLine("empty");
    }
}
