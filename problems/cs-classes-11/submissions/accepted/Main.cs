using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Stats {
        private List<long> data = new List<long>();

        public void Add(long x) {
            data.Add(x);
        }

        public int Count() {
            return data.Count;
        }

        public double Mean() {
            return (double)data.Sum() / data.Count;
        }

        public long Max() {
            return data.Max();
        }

        public long Min() {
            return data.Min();
        }
    }

    static void Main()
    {
        var st = new Stats();
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            if (p[0] == "add") st.Add(long.Parse(p[1]));
            else if (st.Count() == 0) Console.WriteLine("no data");
            else Console.WriteLine(st.Count() + " " + st.Mean().ToString("F2") + " " + st.Max() + " " + st.Min());
        }
    }
}
