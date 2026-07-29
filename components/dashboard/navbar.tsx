export default function Navbar() {
  return (
    <header className="bg-white border-b">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-6">

        <div>
          <h1 className="text-2xl font-bold text-blue-600">
            InfoConnect
          </h1>

          <p className="text-gray-500 text-sm">
            Earn from surveys worldwide
          </p>
        </div>

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
            D
          </div>

          <div>
            <p className="font-semibold">
              Daniel
            </p>

            <p className="text-sm text-gray-500">
              Participant
            </p>
          </div>

        </div>

      </div>
    </header>
  );
}