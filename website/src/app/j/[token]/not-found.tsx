export default function PortalNotFound() {
  return (
    <div className="grid min-h-svh place-items-center p-6 text-center">
      <div>
        <h1 className="text-xl font-semibold">This link is not valid</h1>
        <p className="text-muted-foreground mt-2">
          It may have expired. Please ask your garage to send a new link.
        </p>
      </div>
    </div>
  )
}
