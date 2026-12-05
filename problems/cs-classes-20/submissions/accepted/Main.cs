using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class ParkingLot {
        private readonly int cap;
        private readonly Dictionary<string, long> inside = new Dictionary<string, long>();

        public long Revenue { get; private set; }

        public int Parked {
            get { return inside.Count; }
        }

        public ParkingLot(int cap) {
            this.cap = cap;
        }

        public string Enter(string plate, long t) {
            if (inside.ContainsKey(plate)) return "duplicate";
            if (inside.Count >= cap) return "full";
            inside[plate] = t;
            return "ok";
        }

        public string Leave(string plate, long t) {
            if (!inside.ContainsKey(plate)) return "not found";
            long minutes = t - inside[plate];
            inside.Remove(plate);
            long hours = Math.Max(1, (minutes + 59) / 60);
            Revenue += hours * 30;
            return "fee " + hours * 30;
        }
    }

    static void Main()
    {
        int[] first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var lot = new ParkingLot(first[0]);
        for (int i = 0; i < first[1]; i++) {
            string[] p = Console.ReadLine().Split();
            long t = long.Parse(p[2]);
            Console.WriteLine(p[0] == "in" ? lot.Enter(p[1], t) : lot.Leave(p[1], t));
        }
        Console.WriteLine("revenue " + lot.Revenue);
        Console.WriteLine("parked " + lot.Parked);
    }
}
